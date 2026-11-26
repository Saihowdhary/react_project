//comman Js vs  ES Modules
//commonjs
const app=require('./MODULES/files/data.js');

const addition=app.add(1,2);
const subtraction=app.sub(1,2);
const multiplication=app.mul(1,2);
const division=app.div(1,2);




//files and directories

const files=require('./MODULES/files/path.js');

//getting directory and file name
const directoryName=files.getDirectoryName();
const fileName=files.getFileName();

//creating a directory
const fs=require('fs');
const path=require('path');

const newDirectory=path.join(__dirname,'newFolder');

try{
    if(!fs.existsSync(newDirectory)){
        fs.mkdirSync(newDirectory);
    }
}
catch(err){
    console.log(err);
}

//creating a file inside the directory
const newfile=path.join(newDirectory,'newFile.txt');
try{
    if(!fs.existsSync(newfile)){
        //write the file
        fs.writeFileSync(newfile,'Hello World');
    }
}
catch(err){
    console.log(err);
}

//updating the file

const appendFile=fs.appendFileSync(newfile,'\nHello World 2');

const readFile=fs.readFileSync(newfile,'utf8');



//http 

//const httpServer=require('./MODULES/http/http.js');

const routes=require('./MODULES/http/routes.js');
console.log(routes);






