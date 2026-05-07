const mongoose = require('mongoose');
const dns = require('dns');

const connectDB = (url) => {
  dns.setServers(['8.8.8.8']);
  dns.setDefaultResultOrder('ipv4first');

  return mongoose.connect(url);
}

module.exports = connectDB
