import Product from "../models/Product.js";

export async function getProducts(req, res) {
    try {
        const products = await Product.find().lean();
        res.status(200).json(products);
    } catch (error) {
        console.log("Error", error.message);
        res.status(500).json({ message: "Something went wrong." });
    }
}

export async function buyProduct(req, res) {
    try {
        const { id } = req.params;
        const productId = Number(id);

        const product = await Product.findOne({ id: productId });

        if (!product) {
            return res.status(404).json({ message: "Product not found." });
        }

        if (product.stock <= 0) {
            return res.status(409).json({ message: "Out of stock." });
        }

        product.stock -= 1;
        await product.save();

        // Broadcast the updated stock to every connected client in real time.
        const io = req.app.get("io");
        if (io) {
            io.emit("stockUpdate", { id: product.id, stock: product.stock });
        }

        res.status(200).json({ message: "Purchase successful", data: product });
    } catch (error) {
        console.log("Error", error.message);
        res.status(500).json({ message: "Something went wrong." });
    }
}

export async function returnProduct(req, res) {
    try {
        const { id } = req.params;
        const productId = Number(id);

        const product = await Product.findOne({ id: productId });

        if (!product) {
            return res.status(404).json({ message: "Product not found." });
        }

        product.stock += 1;
        await product.save();

        // Broadcast the updated stock to every connected client in real time.
        const io = req.app.get("io");
        if (io) {
            io.emit("stockUpdate", { id: product.id, stock: product.stock });
        }

        res.status(200).json({ message: "Removed from cart", data: product });
    } catch (error) {
        console.log("Error", error.message);
        res.status(500).json({ message: "Something went wrong." });
    }
}
