const jwt = require("jsonwebtoken");
require("dotenv").config();

function authenticate(req, res, next) {
    // Get the token from headers
    const authHeader = req.headers.authorization
    if (!authHeader) {
        res.status(401).json({
            error: "Access denied"
        });
        return;
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        res.status(401).json({
             error: "Access token is missing or null"
        });
        return;
    }

    // Verify with jwt
    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

        req.user = decodedToken; 
    
        next();
    } catch (error) {
        res.status(401).json({
            error: "Invalid or expired token!"
        });
    }
};

module.exports = authenticate;