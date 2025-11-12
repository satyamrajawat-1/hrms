import { prisma } from "../../../../lib/prismaClient"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import * as z from "zod"
import { NextResponse } from "next/server"
export async function POST(request) {
    const companySchema = z.object({
        companyName: z.string().trim().min(1,"company name is required"),
        name:z.string().trim().min(1,"name is required"),
        email:z.email().trim().min(1,"email is required"),
        phone:z.coerce.string().min(1,"phone is required").regex(/^\d{10}$/, "Invalid phone number").min(10,"Invalid Number").max(10,"Invalid Number"),
        password:z.coerce.string().min(1,"Password is required").min(6,"Atleast 6 Characters"),
        confirmPassword:z.coerce.string().min(1,"Password is required").min(6,"Atleast 6 Characters")
    })
    .refine((data)=>data.confirmPassword===data.password , {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    })
    const reqBody =await request.json()
    const result = companySchema.safeParse(reqBody)
    const { companyName, name, email, phone, password } = result.data;
    if(!result.success){
        return  NextResponse.json({success:false , message:result.error.issues[0].message},{status:400})
    }
    const existedCompany = await prisma.company.findFirst({
        where:{
            companyName
        }
    })
    if(existedCompany){
        return  NextResponse.json({success:false , message:"company name already exist"},{status:400})
    }
    const hashedPassword = await bcrypt.hash(password,10)
    const createdBy = await prisma.user.findFirst({
        where:{
            AND:[{email} , {name}]
        }
    })
    console.log(createdBy?.id)
    const newCompany = await prisma.company.create({
        data:{
            companyName,
            name,
            email,
            phone,
            password:hashedPassword,
            createdById:createdBy?.id
        }
    })
    if(!newCompany){
        return  NextResponse.json({success:false , message:"error in creating company"},{status:400})
    }

    return NextResponse.json({success:true , message:"company created succesfully" , data:newCompany} , {status:200})
}