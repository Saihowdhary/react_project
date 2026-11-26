const express =require('express')
const path =require('path')

const app=express();

const port=3000;



const data=[{
    "name":"sachin",
    "age":20,
    "city":"pune"
},
{
    "name":"sachin",
    "age":21,
    "city":"delhi"
},
{
    "name":"sachin",
    "age":22,
    "city":"Chennai"
}]

app.use(express.json())

app.get('/products',(req,res)=>{
   return res.json(
        {
            message:'data recieved',
            data:data
        }
    )
})

app.get('/products/:age',(req,res)=>{
    const age1 =req.params.age;
    const product=data.find((data)=>age1==data.age);
    if (product) {
        return res.json(
            {
                message:'data recieved',
                data:product
            }
        )
    } else {
        return res.status(404).json(
            {
                message:'data not found'
            }
        )
    }

})



app.post('/data',(req,res)=>{
    return res.json(
        {
            message:'data recieved',
            data:req.body
        }
    )
})



app.listen(port,()=>{
    console.log('running at port',{port})
})

app.set('view engine','ejs')

app.set('views',path.join(__dirname,'views'))

const products=[{
    "id":1,
    "name":"product1",
    
},
{
    "id":2,
    "name":"product2",
    
},
{
    "id":3,
    "name":"product3",
    
}]

app.get('/',(req,res)=>{
    res.render('home',{"title":"this is home page",products:products})
})
