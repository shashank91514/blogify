const { Router } = require("express");
const multer = require("multer");
const path = require("path");
const mongoose = require("mongoose");

const Blog = require("../models/blog");
const Comment = require("../models/comments");

const router=Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve(`./public/uploads/`));
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null , fileName);
  },
});
const upload = multer({ storage: storage });

router.get("/favicon.ico", (req, res) => res.status(204).end());



router.get("/add-new", (req,res) => {
    return res.render("addBlog",{
        user: req.user,
    });
});


router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).send("Invalid blog ID");
  }

  const blog = await Blog.findById(id).populate("createdBy");
   if (!blog) return res.status(404).send("Blog not found");

  const comments = await Comment.find({blogId: id})
  .populate("createdBy");
 

  res.render("blog", { user: req.user, blog ,comments});
});


router.post("/comment/:blogId", async(req,res) => {

  if (!req.user) {
    return res.status(401).redirect("/user/signin");
  }

    await Comment.create({
    content: req.body.content,
    blogId:req.params.blogId,
    createdBy:req.user._id
  });
  return res.redirect(`/blog/${req.params.blogId}`);
});



// router.get("/:id", async(req, res) => {
//     const blog = await Blog.findById(req.params.id);
//     return res.render("blog", {
//         user: req.user,
//         blog,
//     });
// });

router.post("/",upload.single("coverImage"), async (req,res) => {
    if (!req.user) {
      return res.status(401).redirect('/user/signin');
    }
    const { title , body } = req.body;
    const blog = await Blog.create({ 
      body,
      title,
      createdBy : req.user._id,
      coverImageURL: req.file ?`/uploads/${req.file.filename}`:undefined,
    });
    return res.redirect(`/blog/${blog._id}`);
  });


module.exports = router;