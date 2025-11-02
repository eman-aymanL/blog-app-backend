const express = require ('express')
const app = express()
const portNum = 3300
const mysql = require('mysql2')

app.use(express.json());



const connection = mysql.createConnection({
    host:'localhost',
    port:3306,
    user:"eman",
    password:'1519',
    database:'blog_app'
})
connection.connect((err)=>{
    if(err){
        console.log(`error connecting to db : ${err.message}`);
        return;
    }
    console.log('connected to db');
    
})

//sign up
app.post('/auth/signup',(req,res)=>{
    const {f_name,m_name,l_name,email,password,confirm_password,DOB,gender} = req.body
    //check if pass is correct
    if(password !== confirm_password){
        return res.status(400).json({message:"password mismatch"})
    }
    //check if user already exist 
    const query =`SELECT * FROM users WHERE email =?`
    connection.execute(query,[email],(err,results)=>{
        if(err){
            return res.status(500).json({message:"error checking the user",error:err.message})
        }
        if(results.length>0){
            return res.status(409).json({message:"user already exists"})
        }
        //insert the user
        const insertQuery = `INSERT INTO users (f_name,m_name,l_name,email,password,DOB,gender) VALUES (?,?,?,?,?,?,?)`
        connection.execute(insertQuery,[f_name,m_name,l_name,email,password,DOB,gender],(err,results)=>{
        if(err){
            return res.status(500).json({message:'error inserting user',error:err.message})
        }
        return res.status(201).json({message:'user created successfully',results})
        })
    }) 

} )

//login
app.post('/auth/login', (req, res) => {
    const { email, password } = req.body

    const query = `SELECT * FROM users WHERE email = ? AND password = ?`
    connection.execute(query, [email, password], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'error checking user', error: err.message })
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'user data not valid' })
        }

        return res.status(200).json({ message: 'Login successful', results })
    })
})

//get profile and the deriverd
app.get('/users/profile/:id' ,(req,res)=>{
    const {id} = req.params  
    const query =`SELECT email,f_name,l_name,gender,YEAR(CURDATE())-YEAR(DOB) AS age FROM users WHERE id=?`
    connection.execute(query,[id],(err,results)=>{
        if(err){
            return res.status(500).json({message:'error fetching user', error:err.message})
        }
        if(results.length>0){
            return res.status(200).json({message:'user fetched successful',results})
        }
        return res.status(404).json({message:'user Not Found'})
    })
})


//update user
app.patch('/users/update/:id',(req,res)=>{
    const {id} = req.params 
    const {f_name,l_name} = req.body 
    const checkQuery = `SELECT * FROM users WHERE id = ?`
    const query = `UPDATE users SET f_name = ? ,l_name = ? WHERE id = ?`

    connection.execute(checkQuery,[id],(err,results)=>{
        if(err){
            return res.status(500).json({message:'error updating user',error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:'user Not Found'})
        }
        connection.execute(query,[f_name,l_name,id],(err,results)=>{
            if(err){
                return res.status(500).json({message:'error updating user',error:err.message})
            }
            if(results.affectedRows==0){
                return res.status(200).json({message:'No changes happened'})
            }
            return res.status(200).json({message:'user updated successfully',results})
        })
    })

})

//delete user
app.delete('/users/delete/:id',(req,res)=>{
    const {id}= req.params
    const query = `DELETE FROM users WHERE  id =?`
    connection.execute(query,[id],(err,results)=>{
        if(err){
            return res.status(500).json({message:'error deleting user',error:err.message})
        }
        if(results.affectedRows===1){
            return res.status(200).json({message:'user deleted successfully',results})
        }
        return res.status(404).json({message:'user Not found'})
    }) 
})

//get all users
app.get('/users',(req,res)=>{
    const query = `SELECT * FROM users`
    connection.execute(query,(err,results)=>{
        if(err){
            return res.status(500).json({message:'error fetching users',error:err.message})
        }
        if(results.length==0){
    return res.status(404).json({message:'No users found'})
}

        return res.status(200).json({message:'all users fetched successfully',results})
    })
})

//serach on users by f_name
app.get('/users/search',(req,res)=>{
    const {f_name} = req.query
    const query = `SELECT * FROM users WHERE f_name LIKE ?`
    connection.execute(query,[`%${f_name}%`],(err,results)=>{
        if(err){
            return res.status(500).json({message:"error fetching user",error:err.message})
        }
        if(results.length>0){
            return res.status(200).json({message:'Done',results})
        }
        return res.status(404).json({message:'No users found'})
    })
})
//////////////////////////////////////////////////////////////////////////


//create blog
app.post('/blog',(req,res)=>{
    const {title,content,user_id} = req.body
    const checkQuery= `SELECT f_name FROM users WHERE id =?`
    connection.execute(checkQuery,[user_id],(err,results)=>{
        if(err){
            return res.status(500).json({message:'failed to execute query',error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:'user Not Found'})
        }
        const query = `INSERT INTO blogs (title,content,user_id) VALUES (?,?,?)`
        connection.execute(query,[title,content,user_id],(err,results)=>{
            if(err){
            return res.status(500).json({message:'failed to insert blog query',error:err.message})
        }
        return res.status(201).json({message:'blog created successfully!',data:results})
        })
    })
})

//update blog
app.patch('/blog/:blogId',(req,res)=>{
    const{blogId} =req.params
    const{title,content,user_id} =req.body
    //check user exist?
    const checkUserQuery = `SELECT f_name FROM users WHERE id=?`
    connection.execute(checkUserQuery,[user_id],(err,results)=>{
        if(err){
            return res.status(500).json({message:"failed execute checking user query",error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:"user Not Found"})
        }
        //check blog exist?
        const checkBlogQuery = `SELECT * FROM blogs WHERE id =?`
        connection.execute(checkBlogQuery,[blogId],(err,results)=>{
            if(err){
            return res.status(500).json({message:"failed execute checking user query",error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:"blog Not Found"})
        }
        //check if the blog i wanna update belong to the user 
        if(user_id == results[0].user_id){
            //update the blog
            const query = `UPDATE blogs SET title = ?, content = ?  WHERE id = ? AND user_id = ?`
            connection.execute(query,[title,content,blogId,user_id],(err,results)=>{
                if(err){
            return res.status(500).json({message:"failed execute checking user query",error:err.message})
             }
             if(results.affectedRows==0){
                 return res.status(400).json({message:"failed to update blog"})
             }
             return res.status(200).json({message:"Done",data:results})
            })
        }else{
            return res.status(403).json({message:"you dont own the blog"})
        }

        })
    })
})

//delete blog
app.delete('/blog/:blogId',(req,res)=>{
    const{blogId} = req.params
    const {user_id} = req.body
    //check user exist?
    const checkUserQuery =`SELECT f_name FROM users WHERE id =?`
    connection.execute(checkUserQuery,[user_id],(err,results)=>{
        if(err){
            return res.status(500).json({message:'failed checking user existence query',error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:'user Not Found'})
        }
    //check blog exist?
    const checkBlogQuery = `SELECT * FROM blogs WHERE id =?`
    connection.execute(checkBlogQuery,[blogId],(err,results)=>{
        if(err){
            return res.status(500).json({message:'failed checking blog existence query',error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:'blog Not Found'})
        }
        //check if authorized
        if(user_id==results[0].user_id){
            const query = `DELETE FROM blogs WHERE id = ? And user_id =?`
            connection.execute(query,[blogId,user_id],(err,results)=>{
                 if(err){
                    return res.status(500).json({message:'failed deleting blog  query',error:err.message})
                }
                if(results.affectedRows==0){
                    return res.status(400).json({message:'failed to delete the blog'})
                }
                return res.status(200).json({message:'blog deleted successful',results})
            })
        }else{
            return res.status(403).json({message:"you dont own the blog"})
        }
    })
    })
})


//getAllBlogs
app.get('/blog',(req,res)=>{
    const query =`SELECT * FROM blogs`
    connection.execute(query,(err,results)=>{
        if(err){
            return res.status(500).json({message:'failed getting blogs query',error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:'Not found blogs'})    
        }
        return res.status(200).json({message:'getting all blogs successfully',results})
    })
})


//get specific blogs to user
app.get('/blog/:blogId',(req,res)=>{
    const {blogId} = req.params
    const query =`SELECT * FROM blogs WHERE id=?`
    connection.execute(query,[blogId],(err,results)=>{
        if(err){
            return res.status(500).json({message:'failed getting blogs query',error:err.message})
        }
        if(results.length==0){
            return res.status(404).json({message:'Not found blogs'})    
        }
        return res.status(200).json({message:'blog fetched successfully',results})
    })
})


app.listen(portNum,()=>{
    console.log(`server is running successfully on port ${portNum}`);
    
})