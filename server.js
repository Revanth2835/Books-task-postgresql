const express = require('express') 
const pool = require('./db/db') 

const app = express() 

app.use(express.json()) 


const PORT = process.env.PORT || 5000 
// ==================================================== home page ======================== 
app.get('/',(req,res)=>{
    res.writeHead(200,{
        'Content-Type' : 'text/plain'
    })
    res.end("Welcome to Books API")
})


// ================================= get all the books ===> GET ====================== 
app.get('/books', async(req,res)=>{

    try { 
    const result = await pool.query(
        'SELECT * FROM books order by id'
    )
    res.status(200).json(result.rows)

}catch(err){
    console.log(err)
    res.status(404).json({
        message:"Not found"
    })
}
})

//============================ get a single book  ==> GET ==========================
app.get('/books/:id',async(req,res)=>{

    try{
        const bookId = req.params.id 
    const result = await pool.query(
        `select * from books where id = ${bookId}` 
    )
    if(result.rows.length ===0){
        return res.status(404).json({
            message : "Book not found"
        })
        
    }else{
        res.status(200).json(result.rows[0])
    }
    

    }catch(err){
        console.log(err)
        res.status(404).json({
            message : "Book not found"
        })
    }
    
})

// ================================== create a new Book =====================================
//parameterized query
app.post('/books',async(req,res)=>{

    // const book = req.body 
    // we can provide usig postman or can also define the book here

    const book = `{
        "title" : "C Programming",
        "author" : "Balaguruswamy",
        "price" :200
    }`

    try {
        const result =await pool.query(
        `INSERT INTO books(book_data) VALUES ($1) RETURNING *` ,[book]
    )
    res.status(201).json(result.rows[0])

    }catch(err){
        console.log(err)
        res.status(404).json({
            message:"Unable to create the book"
        })
}
    
})

// ====================================== update the book(update price) ================= 
// updating the price of book if book name is somehting(ex The Lion King)
app.put('/books',async(req,res)=>{
    const {title ,price} = req.body 
    try{
        const result = await pool.query(
        `update books 
        set book_data = jsonb_set(book_data,'{price}',$1::jsonb)
        where book_data->>'title' = $2 returning *`,[JSON.stringify(price),title]
    )
         if(result.rows.length ===0){
        return res.status(404).json({
            message : "Book not found to update"
        })
        
    }
    res.status(200).json(result.rows[0])

    }catch(err){
        console.log(err)
        res.status(404).json({
            message : "Book not found"
        })
    }
   
    
})

// ====================================== delete a book=======================
app.delete('/books',async(req,res)=>{
    const {title} = req.body 
    try{
        const result = await pool.query(
        `delete from books where book_data->>'title' =$1 returning *`,[title]
    )
    if(result.rows.length===0){
        return res.status(404).json({
            message:"Book not found to delete"
        })
    }
    res.status(200).json({
        message:"Book deleted succesfully"
    ,
    deleted_book:result.rows[0]
    })
    }catch(err){
        console.log(err)
        res.status(404).json({
            message : "Book not found"
        })
    }
    
})

app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`)
})