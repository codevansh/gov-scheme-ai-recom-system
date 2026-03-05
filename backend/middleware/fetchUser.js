import jwt from 'jsonwebtoken'

export const fetchUser = (req, res, next) => {
    const token = req.header('auth-token')
    if (!token) {
        return res.status(401).send({
            errors: "Please Authenticate using valid Token"
        })
    } else {
        try {
            const data = jwt.verify(token, process.env.JWT_SECRET)
            req.user = data.user
            next();
        } catch (error) {
            res.status(401).json({
                message: error.message || "Invalid Token"
            })
        }
    }
}