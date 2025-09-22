 
const express = require('express');
const setupSwaggerUI = require('./utils/apiDoc.js');
const  { createRateLimiter }  = require('./utils/apiRateLimiter.js');
const cors = require('cors');
const connectDB = require('./config/database.js');
// Configure the Entity routes
const routes =  require('./routes'); 
// const authMiddleware = require('./middleware/authMiddleware');
 
 /**
 * Starts the application on the port specified.
 */
require('dotenv').config();

connectDB();


const app = express();

// Middleware to parse JSON
app.use(express.json({ limit: '50mb' })); // For large image data
app.use(express.urlencoded({ extended: true, limit: '50mb' }));


// Enables CORS
app.use(cors({ origin: '*' }));

 
// Configures the authentication middleware
// to set the currentUser to the requests
// app.use(authMiddleware);

// Setup the Documentation
setupSwaggerUI(app);

// Default rate limiter
const defaultRateLimiter = createRateLimiter({
  max: 500,
  windowMs: 15 * 60 * 1000,
  message: {success: false, error: 'errors.429'},
});
app.use(defaultRateLimiter);

 
 



app.use('/api', routes);


const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});