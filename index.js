const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cookiePaser = require("cookie-parser");

// global error logging to surface uncaught errors during startup
process.on('uncaughtException', (err) => {
   console.error('UNCAUGHT EXCEPTION:', err && err.stack ? err.stack : err);
   process.exit(1);
});
process.on('unhandledRejection', (reason) => {
   console.error('UNHANDLED REJECTION:', reason && reason.stack ? reason.stack : reason);
   process.exit(1);
});

const Blog = require("./models/blog");

const userRoute = require("./routes/user");
const blogRoute = require("./routes/blog");
const { checkForAuthenticationCookie } = require("./middlewares/authentication");

const app = express();
const PORT=8000;

mongoose.connect("mongodb://localhost:27017/blogify")
.then((e) => console.log("MongoDb Connected"))
.catch(err => console.error("MongoDB Error:",err));

app.set("view engine" , "ejs");
app.set("views", path.resolve("./views"));

app.use(express.urlencoded({ extended: false}));
app.use(express.json());
app.use(cookiePaser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.get("/", async (req,res) => {
   const allBlogs = await Blog.find({});
     res.render("home",{
        user:req.user,
        blogs: allBlogs,
     });
    
});

// app.get("/",(req,res) => {
//      res.render("home",{
//         user:req.user,
//      });
    
// });

app.use("/user", userRoute);
app.use("/blog", blogRoute);

app.listen(PORT,() => console.log(`Server started at PORT:${PORT}`)); 