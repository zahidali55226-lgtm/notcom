// This file is your database. 
// You can edit this data directly to add new items, change prices, or rename products.
// Make sure the "category" is exactly one of: "t-shirts", "jackets", "bags"

const products = [
    {
        id: 1,
        name: "Premium Onyx T-Shirt",
        price: 45.00,
        category: "t-shirts",
        image: "images/tshirt1.png"
    },
    {
        id: 2,
        name: "Essential White Tee",
        price: 35.00,
        category: "t-shirts",
        image: "images/tshirt2.png"
    },
    {
        id: 3,
        name: "Urban Maverick Jacket",
        price: 180.00,
        category: "jackets",
        image: "images/jacket1.png"
    },
    {
        id: 4,
        name: "Midnight Bomber",
        price: 150.00,
        category: "jackets",
        image: "images/jacket2.png"
    },
    {
        id: 5,
        name: "Signature Leather Tote",
        price: 220.00,
        category: "bags",
        image: "images/bag1.png"
    },
    {
        id: 6,
        name: "Nomad Canvas Backpack",
        price: 95.00,
        category: "bags",
        image: "images/bag2.png"
    }
];

// We export it to the global object to make it accessible by app.js
window.productData = products;
