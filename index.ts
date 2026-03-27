import express from 'express';
import db from "./Utils/db";
import morgan from 'morgan';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import 'dotenv/config';

const app = express();
const port = 3000;
const SECRET_KEY = process.env.SECRET_KEY;
app.use(morgan('combined'));
app.use(express.json());

async function isAuth(req,res,next){
    const authHeader = req.headers['authorization'];
    if(!authHeader){
        return res.status(401).json({
            message : "Token not found"
        })
    }
    else{
        const token = authHeader.split(" ")[1];
        await jwt.verify(token,SECRET_KEY,(err,user)=>{
            if(err){
                if(err.name === 'TokenExpiredError'){
                    return res.status(401).json({error : "Token Expired"})
                }
                return res.status(403).json({ error: 'Invalid token' });
            }

            req.user = user;
            next();
        });
    }

}

app.get('/',async(req,res)=>{
    const result = await db.query('Select * from users');
    console.log(result.rows);
    res.status(200).send('Health is good');
})

//user endpoint
app.post('/signup',async(req,res)=>{
    const username = req.body.username;
    const password = req.body.password;
    const result = await db.query(`SELECT username FROM users WHERE username = $1`,[username]);
    if(result.rowCount <= 0){
        const hashpassword = await bcrypt.hash(password,10);
        try{
            await db.query(
                `
                INSERT INTO users(username , password)
                values($1,$2)
                `,
                [username,hashpassword]
            )
            return res.status(200).json({
                message : "Successfuly Register User"
            })
        }catch(err){
            console.log(err)
            return res.status(500).json({
                message : "Database error"
            })
        }
    }
    else{
        return res.json({
            message : "User Already Exists"
        })
    }
}); 

app.post('/login',async(req,res)=>{
    const username = req.body.username;
    const password = req.body.password;
    const result = await db.query(
        `
        Select * from users where username = $1
        `,
        [username]
    );
    if(result.rows[0].username == username){
        const hashpassword = result.rows[0].password;
        const isPassword = await bcrypt.compare(password,hashpassword);
        if(isPassword){
            const token = await jwt.sign({
                username : username
            },SECRET_KEY)
            return res.json({
                token : token
            })
        }
        else{
            return res.json({
                message : "Invalid Password"
            })
        }
    }
    else{
        return res.json({
            message : "Invalid Username"
        })
    }
})

// i dont know about this route 
app.get('/me',isAuth,async(req,res)=>{
    const username = req.user.username;
    const result = await db.query(
        `
        Select * from users where username = $1
        `,
        [username]
    )
    if(result.rows === 0){
        return res.status(404).json({
            message : "User not found"
        })
    }
    return res.json({
        message : result.rows[0]
    })
})

//group
/*
- [ ] POST /groups
- [ ] POST /groups/:id/add-member
- [ ] GET /groups/:id
- [ ] GET /users/:id/groups
 */
app.post('/group',(req,res)=>{

})

app.post('/groups/:id/add-member',(req,res)=>{

})

app.get('/groups/:id',(req,res)=>{

})
app.get('/users/:id/groups',(req,res)=>{

})

//## Expenses
// - [ ] POST /expenses
// - [ ] GET /groups/:id/expenses

app.post('/expenses',(req,res)=>{

})
app.get('/groups/:id/expenses',(req,res)=>{

})

//## Balances
// - [ ] GET /groups/:id/balances
app.get('/groups/:id/balances',(req,res)=>{

})

app.listen(port,()=>{
    console.log(`Server is Listening port : ${port}`);
    
})