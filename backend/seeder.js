// Usage: npm run seed        (loads data/products.json)
//        npm run seed -- --reset   (also clears existing products first)
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, 'config', 'config.env') });

const mongoose = require('mongoose');
const Product = require('./models/productModel');
const products = require('./data/products.json');

(async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        if (process.argv.includes('--reset') || (await Product.countDocuments()) === 0) {
            await Product.deleteMany();
            await Product.insertMany(products);
            console.log(`Seeded ${products.length} products`);
        } else {
            console.log('Products already exist. Use "npm run seed -- --reset" to replace them.');
        }
    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
})();
