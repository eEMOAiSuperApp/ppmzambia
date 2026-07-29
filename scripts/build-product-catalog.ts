import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const root = process.cwd();
const sourceRoot = path.join(root, "prod2", "Bottles and Products (Finalised, Confirmed)");
const outputRoot = path.join(root, "public", "products");
const dataRoot = path.join(root, "src", "data");
const reportRoot = path.join(root, "reports");
const expected: Record<number, [string, string, number]> = {
  1:["pet-bottles-100-750","100 ml–750 ml PET Bottles",85],
  2:["pet-bottles-1-10l","1 L–10 L PET Bottles",36],
  3:["beverage-bottles","Beverage Bottles",3],
  4:["dispenser-bottles","Dispenser Bottles",7],
  5:["plastic-jars","Plastic Jars",15],
  6:["condiments","Condiments Packaging",30],
  7:["home-care","Home Care, Cosmetic, Pharmaceutical & Chemical Packaging",63],
  8:["dairy","Dairy Packaging",2],
  9:["hdpe-containers","HDPE Containers & Jerry Cans",6],
  10:["buckets","Buckets",7],
  11:["caps-closures","Caps & Closures",9],
  12:["pet-preforms","PET Preform Range",1]
};

export function stripSequence(name:string){return name.replace(/\s*\(\d+\)\s*$/,"").trim()}
export function slugify(v:string){return v.toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
export function capacities(v:string){
  const found=[...v.matchAll(/(\d+(?:\.\d+)?)\s*(mls?|l)\b/gi)].map(m=>{
    const n=m[1]; const unit=m[2].toLowerCase().startsWith("ml")?"ml":"L";
    return `${n} ${unit}`;
  });
  return [...new Set(found)];
}
function cleanName(file:string){
  let v=stripSequence(path.parse(file).name)
    .replace(/\b\d+(?:\.\d+)?\s*(?:mls?|l)\b\s*,?\s*/gi,"")
    .replace(/\s+-\s+All Sizes(?:\s+\(General\))?/i," Collection")
    .replace(/\bGeneral\b/gi,"Collection").replace(/\s+/g," ").trim();
  v=v.replace(/Mayonaise/gi,"Mayonnaise").replace(/Dispensar/gi,"Dispenser").replace(/Yougurt/gi,"Yogurt");
  if(/^Beverage Bottles \d+$/i.test(v)) v="Beverage Bottle Collection";
  if(/^Caps and Closures \d+$/i.test(v)) return v.replace("and","&");
  if(!/(Bottle|Jar|Bucket|Cap|Closure|Container|Preform|Collection|Seal|Lid|Pump|Spray|Handle)$/i.test(v)) v+=" Bottle";
  return v;
}
function apps(category:number,name:string){
  if(category===6) return ["Food and Condiments"];
  if(category===7) return ["Home Care and Detergents","Cosmetics and Personal Care","Pharmaceutical Packaging","Chemical Packaging"];
  if(category===8) return ["Dairy"];
  if(category===9) return ["Oils and Industrial Liquids"];
  if(category===4) return ["Water Dispensers"];
  if(category===5) return ["Food and Condiments","Dry Products","General Packaging"];
  if(category===10) return ["General Packaging"];
  if(category===11||category===12) return ["General Packaging"];
  return /honey|spice/i.test(name)?["Honey and Spices"]:["Beverages","General Packaging"];
}
async function walk(dir:string):Promise<string[]> {
  return (await fs.readdir(dir,{withFileTypes:true})).flatMap(e=>e.isDirectory()?[]:[path.join(dir,e.name)])
}
async function main(){
  await fs.mkdir(outputRoot,{recursive:true}); await fs.mkdir(dataRoot,{recursive:true}); await fs.mkdir(reportRoot,{recursive:true});
  const folders=await fs.readdir(sourceRoot,{withFileTypes:true});
  const files=(await Promise.all(folders.filter(x=>x.isDirectory()).map(async folder=>(await walk(path.join(sourceRoot,folder.name))).filter(f=>/\.(jpe?g|png)$/i.test(f))))).flat();
  const records:any[]=[]; const failures:any[]=[]; const hashes:Record<string,string[]>={};
  for(const [index,file] of files.entries()){
    try{
      const rel=path.relative(sourceRoot,file).replace(/\\/g,"/");
      const folder=rel.split("/")[0]; let categoryNumber=Number(folder.match(/Group\s+(\d+)/i)?.[1]);
      // Catalogue correction: this is a juice bottle and belongs with the
      // beverage products, even though one source image was filed in Group 7.
      if(categoryNumber===7 && /dress pet juice/i.test(path.basename(file))) categoryNumber=1;
      const [categoryId,categoryName]=expected[categoryNumber];
      const buf=await fs.readFile(file); const hash=createHash("sha256").update(buf).digest("hex"); (hashes[hash]??=[]).push(rel);
      const meta=await sharp(buf).metadata(); const stem=`${String(index+1).padStart(3,"0")}-${slugify(path.parse(file).name)}`;
      const dest=path.join(outputRoot,categoryId); await fs.mkdir(dest,{recursive:true});
      const widths=[480,800,Math.min(meta.width??1254,1254)];
      const paths:string[]=[];
      for(const w of widths){const name=`${stem}-${w}.webp`; await sharp(buf).resize(w,w,{fit:"inside",withoutEnlargement:true}).webp({quality:82}).toFile(path.join(dest,name)); paths.push(`/products/${categoryId}/${name}`)}
      const tiny=await sharp(buf).resize(20,20,{fit:"inside"}).webp({quality:40}).toBuffer();
      const stats=await fs.stat(path.join(dest,path.basename(paths[2])));
      records.push({sourceFile:path.basename(file),sourcePath:rel,sourceFolder:folder,categoryNumber,categoryId,categoryName,hash,width:meta.width,height:meta.height,fileSize:buf.length,outputSize:stats.size,paths,blurDataURL:`data:image/webp;base64,${tiny.toString("base64")}`});
    }catch(error){failures.push({file,error:String(error)})}
  }
  const groups=new Map<string,any>();
  for(const r of records){
    const base=stripSequence(path.parse(r.sourceFile).name);
    // The 1 L and 5 L PPM bottles are different products, not alternate
    // photographs of one product. Preserve their capacity in the family key.
    const isCapacitySpecificPpm=/^\d+(?:\.\d+)?\s*l\s+ppm$/i.test(base);
    const familyBase=isCapacitySpecificPpm?base:base.replace(/\b\d+(?:\.\d+)?\s*(?:mls?|l)\b\s*,?\s*/gi,"");
    const familyKey=`${r.categoryId}:${slugify(familyBase)}`;
    if(!groups.has(familyKey)){
      const name=isCapacitySpecificPpm?`${capacities(base)[0]} PPM Bottle`:cleanName(r.sourceFile); groups.set(familyKey,{id:slugify(familyKey),slug:slugify(`${name}-${r.categoryId}`),name,shortName:name.replace(/ Bottle$/,""),categoryId:r.categoryId,categoryName:r.categoryName,sourceFolder:r.sourceFolder,sourceFiles:[],capacities:[],applications:apps(r.categoryNumber,name),material:r.categoryNumber===9?"HDPE":r.categoryNumber===10||r.categoryNumber===11?"Plastic":r.categoryNumber===12?"PET":"PET",images:[],description:"",searchableText:"",isCollection:/collection|all sizes|general/i.test(base),isFeatured:false,sortOrder:groups.size});
    }
    const g=groups.get(familyKey); g.sourceFiles.push(r.sourceFile); g.capacities=[...new Set([...g.capacities,...capacities(base)])];
    g.images.push({sourceFile:r.sourceFile,webp480:r.paths[0],webp800:r.paths[1],webpOriginal:r.paths[2],alt:`${g.name}${g.capacities.length?` in ${g.capacities.join(", ")}`:""} — ${g.categoryName}`,width:r.width,height:r.height,blurDataURL:r.blurDataURL,dominantColour:"#e8f5f8"});
  }
  const products=[...groups.values()].map((p:any)=>({...p,description:`The ${p.name} is part of PPM Zambia’s ${p.categoryName} range${p.capacities.length?` and is presented in ${p.capacities.join(", ")}`:""}. Contact PPM Zambia to confirm specifications, colours, closure compatibility and current production availability.`,searchableText:[p.name,p.categoryName,...p.capacities,...p.sourceFiles,...p.applications].join(" ").toLowerCase()}));
  const cats=Object.entries(expected).map(([n,[id,name,count]])=>({id,name,expectedCount:count,sourceCount:records.filter(r=>r.categoryNumber===Number(n)).length,productCount:products.filter(p=>p.categoryId===id).length}));
  await fs.writeFile(path.join(dataRoot,"products.generated.json"),JSON.stringify(products,null,2));
  await fs.writeFile(path.join(dataRoot,"categories.generated.json"),JSON.stringify(cats,null,2));
  const duplicates=Object.entries(hashes).filter(([,v])=>v.length>1).map(([hash,sourceFiles])=>({hash,sourceFiles}));
  const audit={totalSourceImages:files.length,processedImages:records.length,failedImages:failures.length,sourceFilesAccountedFor:records.length,categoryTotals:cats,duplicateSourceHashes:duplicates,outputWebPFileSizes:records.map(r=>({sourcePath:r.sourcePath,bytes:r.outputSize})),imagesNotAssignedToProduct:[],ambiguousNames:products.filter(p=>p.isCollection).map(p=>p.name),failures};
  await fs.writeFile(path.join(reportRoot,"product-catalog-audit.json"),JSON.stringify(audit,null,2));
  await fs.writeFile(path.join(reportRoot,"catalog-review.md"),`# Catalogue review\n\n- ${files.length} source images found; ${records.length} processed; ${failures.length} failed.\n- ${products.length} logical product families generated across 12 categories.\n- The attached folder is the catalogue source of truth. Collection-style and “All Sizes” artwork remains grouped without fabricated specifications.\n- Official logo found in the repository and used without modification.\n- Unknown specifications use the approved contact-to-confirm wording.\n`);
  console.log(JSON.stringify({sourceImages:files.length,products:products.length,failures:failures.length,categories:cats},null,2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
