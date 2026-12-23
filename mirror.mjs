import {cpSync,existsSync,readFileSync,readdirSync,statSync} from "node:fs"
import {join} from "node:path"
// Pages may deploy either the main branch root or the artifact produced by Actions.
function publish(rel=""){
 for(const name of readdirSync(join("dist",rel))){
 const target=join(rel,name),src=join("dist",target)
 if(statSync(src).isDirectory())publish(target)
 else if(process.argv.includes("--check")){
 if(!existsSync(target)||!readFileSync(src).equals(readFileSync(target)))throw Error("Stale Pages asset: "+target)
 }else cpSync(src,target)
 }
}
publish()
