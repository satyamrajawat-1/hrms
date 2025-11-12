import { PrismaClient } from "../../../../generated/prisma";
import axios from "axios";
import toast,{ Toaster } from "react-hot-toast";
import { useForm } from "react-hook-form";
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"




const prisma = new PrismaClient()