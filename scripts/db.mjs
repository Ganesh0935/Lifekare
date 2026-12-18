import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
export function localDB(path){
 const sqlite=new DatabaseSync(path)
 sqlite.exec(fs.readFileSync('schema.sql','utf8'))
 return {prepare(sql){const st=sqlite.prepare(sql);let params=[]
 return {bind(...p){params=p;return this},all(){return {results:st.all(...params)}},first(){return st.get(...params)},run(){return {meta:st.run(...params)}}}}}
}
