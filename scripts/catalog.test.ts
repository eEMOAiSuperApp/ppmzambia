import {describe,expect,it} from "vitest";
import {capacities,slugify,stripSequence} from "./build-product-catalog";
describe("catalog normalization",()=>{
  it("removes sequence suffix",()=>expect(stripSequence("Sport (10)")).toBe("Sport"));
  it("parses standard capacities",()=>expect(capacities("500mls, 1l Sport")).toEqual(["500 ml","1 L"]));
  it("creates stable slugs",()=>expect(slugify("Caps & Closures")).toBe("caps-and-closures"));
});
