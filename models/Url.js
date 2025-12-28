const mongoose = require("mongoose")

const schema = mongoose.Schema({
    longUrl: String,
    shortCode: String,
    clicks: {type:Number, default:0}
});

module.exports = mongoose.model("Url" , schema);