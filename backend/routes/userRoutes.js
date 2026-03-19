import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import path from 'path'
import fs from 'fs'

import User from "../models/User.js"
import Scheme from '../models/Scheme.js'
import { getEligibleSchemes } from '../utils/eligibity.js'
import { fetchUser } from '../middleware/fetchUser.js'


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const userId = req.user.id
        const uploadpath = `uploads/users/${userId}`

        fs.mkdirSync(uploadpath, { recursive: true })
        cb(null, uploadpath)
    },
    filename: function (req, file, cb) {
        const documentType = req.body.documentType
        const ext = path.extname(file.originalname)

        const filename = `${documentType}_${req.user.id}_${Date.now()}${ext}`

        cb(null, filename)
    }
})

const filterFiles = (req, file, cb) => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"]

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(new Error("Only Pdf, Jpg,Png are allowed"), false)
    }
    cb(null, true)
}

const upload = multer({
    storage: storage,
    fileFilter: filterFiles,
    limits: {
        fileSize: 2 * 1024 * 1024
    }
})

const userRouter = express.Router()

userRouter.post('/vtps/register', async (req, res) => {

    try {
        const {
            name, email, password, address, phone_no, age, state, college_name, category, income, education_level
        } = req.body

        // Normalize state typos
        const stateMap = {
            'maharasgtra': 'maharashtra',
            'maharastra': 'maharashtra',
            'up': 'uttar pradesh',
            'mh': 'maharashtra'
            // Add more as needed
        };
        const normalizedState = stateMap[state.toLowerCase().trim()] || state.toLowerCase().trim();

        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({
                message: "User Already Exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            address,
            phone_no,
            age,
            state: normalizedState,
            college_name,
            category,
            income,
            education_level,
            role: "user"
        })

        const payload = {
            user: {
                id: user._id,
                role: user.role
            }
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET)

        res.status(201).json({
            success: true,
            token,
            userId: user._id,
            message: "User Rigistered Successfully"
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

userRouter.post('/vtps/login', async (req, res) => {
    try {
        const { email, password } = req.body

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({
                message: "Invalid Credentials"
            })
        }

        const match = await bcrypt.compare(password, user.password)
        if (!match) {
            return res.status(400).json({
                message: "Invalid Credentials"
            })
        }

        const payload = {
            user: {
                id: user._id,
                role: user.role
            }
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET)

        res.json({
            success: true,
            token,
            userId: user._id,
            message: "User logged in successfully"
        })
    } catch (error) {
        return res.status(500).json({
            error: error.message
        })
    }
})

// Admin login route
userRouter.post('/vtps/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({
                message: "Invalid Credentials"
            })
        }

        // Check if user is admin
        if (user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin credentials required."
            })
        }

        const match = await bcrypt.compare(password, user.password)
        if (!match) {
            return res.status(400).json({
                message: "Invalid Credentials"
            })
        }

        const payload = {
            user: {
                id: user._id,
                role: user.role
            }
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET)

        res.json({
            success: true,
            token,
            userId: user._id,
            message: "Admin logged in successfully"
        })
    } catch (error) {
        return res.status(500).json({
            error: error.message
        })
    }
})

// Verify admin route - checks if token has admin role
userRouter.get('/vtps/admin/verify', fetchUser, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            })
        }

        res.json({
            success: true,
            isAdmin: true,
            userId: req.user.id
        })
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
})

userRouter.get('/vtps/users/:id', fetchUser, async (req, res) => {
    if (req.user.id !== req.params.id) {
        return res.status(403).json({ message: "Access Denied" })
    }

    const user = await User.findById(req.params.id).select('-password')
    res.json(user)
})

userRouter.put('/vtps/users/:id', fetchUser, async (req, res) => {
    if (req.user.id !== req.params.id) {
        return res.status(403).json({ message: "Access Denied" })
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password')
    res.json(user)
})

userRouter.get('/vtps/users/:id/eligible-schemes', fetchUser, async (req, res) => {

    if (req.user.id !== req.params.id && req.user.role !== "admin") {
        return res.status(403).json({ message: "Access Denied" })
    }

    try {

        const user = await User.findById(req.params.id).select('-password')
        const schemes = await Scheme.find()

        const eligibleSchemes = getEligibleSchemes(user, schemes)
        res.json(eligibleSchemes)

    } catch (error) {
        return res.json({
            message: error.message
        })
    }
})


userRouter.post('/vtps/users/upload-document', fetchUser, upload.single("document"), async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({
                message: "File upload failed"
            })
        }

        const userId = req.user.id
        const documentType = req.body.documentType

        if (!documentType) {
            return res.status(400).json({
                message: "Document type required"
            })
        }

        const fileUrl = `uploads/users/${userId}/${req.file.filename}`

        await User.findByIdAndUpdate(
            userId,
            {
                $pull: {
                    documents: {
                        type: documentType
                    }
                }
            }
        )

        await User.findByIdAndUpdate(
            userId,
            {
                $push: {
                    documents: {
                        type: documentType,
                        fileUrl: fileUrl
                    }
                }
            }
        )

        res.json({
            success: true,
            message: "document uploaded Successfully",
            fileUrl
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
})

// DELETE document endpoint
userRouter.delete('/vtps/users/:userId/documents/:docId', fetchUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const { userId: paramUserId, docId } = req.params;

    // Ensure the token user matches the param user
    if (userId !== paramUserId) {
      return res.status(403).json({ message: "Access denied" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const docIndex = user.documents.findIndex(
      (doc) => doc._id.toString() === docId
    );

    if (docIndex === -1) {
      return res.status(404).json({ message: "Document not found in DB" });
    }

    const fileUrl = user.documents[docIndex].fileUrl; 
    // Example: uploads/users/123/aadhaar_123_123.pdf

    if (fileUrl) {
      const fullPath = path.join(process.cwd(), fileUrl);

      try {
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          console.log("Deleted file:", fullPath);
        } else {
          console.log("File not found on disk:", fullPath);
        }
      } catch (fileErr) {
        console.warn("File delete error:", fileErr.message);
      }
    }

    // Remove document from MongoDB
    user.documents.splice(docIndex, 1);
    await user.save();

    res.json({
      success: true,
      message: "Document deleted successfully"
    });

  } catch (error) {
    console.error("DELETE DOC ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


export default userRouter