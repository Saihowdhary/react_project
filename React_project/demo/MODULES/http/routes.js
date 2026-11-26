const http=require('http');

const post_route = http.createServer((req,res)=>{
    if (req.url==='/'){
        res.writeHead(200,{'Content-Type':'text/html'});
        res.write('Home Page');
        res.end();
    }
    else if(req.url==='/about'){
        res.writeHead(200,{'Content-Type':'text/html'});
        res.write('About Page');
        res.end();
    }
    else if(req.url==='/contact'){
        res.writeHead(200,{'Content-Type':'text/html'});
        res.write('Contact Page');
        res.end();
    }
    else{
        res.writeHead(404,{'Content-Type':'text/html'});
        res.write('Page not found');
        res.end();
    }
})

post_route.listen(3001,()=>{
    console.log('Server is running on port 3001');
});

module.exports=post_route;