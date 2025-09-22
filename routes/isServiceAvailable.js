module.exports =  (routes)=>{
    routes.use('/isServiceAvailable', require('../controllers/isServiceAvailable'));  
}