const data=require('path');

//finding directory and file name
function getDirectoryName(){
    return __dirname;
}
function getFileName(){
    return __filename;
}

module.exports={getDirectoryName,getFileName}