

import mongoose,{Document,Schema} from "mongoose";

   enum UserRole {
          Admin = 'admin',
          User = 'user',
        }
export interface IUser extends Document {
 
  name: string;
  email: string;
  password: string;
  photo: string;
  role:UserRole,
  linkdin: string;
  facebook: string;
  instagram: string;

}


const schema: Schema<IUser> = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
    //  required: true,
    },
    
    linkdin: {
      type: String,
   //   required: true,
    },
    facebook: {
      type: String,
     // required: true,
    },
    instagram: {
      type: String,
      //required: true,
    },
    photo: {
      type: String,
      required: true,
    },
    role: {
      type:String,
      default:UserRole.User,
      enum:Object.values(UserRole)
    },
  },
  {
    timestamps: true,
  }
);


export const User = mongoose.model<IUser>("User", schema);

