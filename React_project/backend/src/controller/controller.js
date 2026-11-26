import User from "../models/User.js";

export async function getEmployee(req, res)  {
        try{
            const users = await User.find().lean();
            res.status(200).json(users);
        }
        catch(error){
            console.log("Error",error.message);
            res.status(500).json({ message: "Something went wrong." });
        }
    }

export async function postEmployee(req, res)  {
        try{
            const { name, password } = req.body;

            if (!name || !password || password.length < 6) {
                return res.status(400).json({ message: "Name and password are required." });
            }

            const existingUser = await User.findOne({ name });
            if (existingUser) {
                return res.status(409).json({ message: "User already exists." });
            }

            const newUser = await User.create({ id: Date.now(), name, password });

            res.status(201).json({ message: "Employee added successfully", data: { id: newUser.id, name } });
        }
        catch(error){
            console.log("Error",error.message);
            res.status(500).json({ message: "Something went wrong." });
        }
    }

export async function updateEmployee(req, res)  {
        try {
            const { id } = req.params;
            const { name, password } = req.body;

            if ((!name || !password) || !password.length >= 6) {
                return res.status(400).json({ message: "Name and password are required." });
            }

            const employeeId = Number(id);
            const updatedUser = await User.findOneAndUpdate(
                { id: employeeId },
                { name, password },
                { new: true }
            );

            if (!updatedUser) {
                return res.status(404).json({ message: "Employee not found." });
            }

            res.status(200).json({ message: "Employee updated successfully", data: { id: employeeId, name } });
        }
        catch(error){
            console.log("Error",error.message);
            res.status(500).json({ message: "Something went wrong." });
        }
    }

export async function loginEmployee(req, res)  {
        try{
            const { name, password } = req.body;

            if (!name || !password) {
                return res.status(400).json({ message: "Name and password are required." });
            }

            const user = await User.findOne({ name, password });

            if (!user) {
                return res.status(401).json({ message: "Invalid username or password." });
            }

            res.status(200).json({ message: "Login successful", data: { id: user.id, name: user.name } });
        }
        catch(error){
            console.log("Error",error.message);
            res.status(500).json({ message: "Something went wrong." });
        }
    }

export async function deleteEmployee(req, res)  {
        try{
            const { id } = req.params;

            const employeeId = Number(id);
            const deletedUser = await User.findOneAndDelete({ id: employeeId });

            if (!deletedUser) {
                return res.status(404).json({ message: "Employee not found." });
            }

            res.status(200).json({ message: "Employee deleted successfully", data: { id: deletedUser.id, name: deletedUser.name } });
        }
        catch(error){
            console.log("Error",error.message);
            res.status(500).json({ message: "Something went wrong." });
        }
    }
