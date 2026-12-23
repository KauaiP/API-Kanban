import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Communication } from "../enums/communication.enum";
import { HydratedDocument } from "mongoose";

@Schema({timestamps: true})
export class User {

    @Prop({required: true, trim: true})
    firstName: string;

    @Prop({required: true, trim: true})
    lastName: string;

    @Prop({required: true, trim: true, unique: true})
    email: string;

    @Prop({required: true, trim: true, select: false})
    password: string;

    @Prop({ trim: true })
    photoUrl?: string;

    @Prop({type: [String], enum: Object.values(Communication), default: Communication.NEW_TASKS})
    communication: Communication[];

    @Prop({trim: true, unique: true, sparse: true})
    x: string;

    @Prop({trim: true, unique: true, sparse: true})
    instagram: string;

    @Prop({trim: true, unique: true, sparse: true})
    linkedin: string;

    @Prop({required: true, default: 0})
    totalTasksCompleted: number;

    @Prop({required: true, default: 0})
    totalWorkMinutes: number;

    @Prop({required: true, default: 0})
    workCount: number;

    @Prop({required: true, trim: true})
    position: string
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const { password: _password, ...rest } = ret;
    return rest;
  },
});