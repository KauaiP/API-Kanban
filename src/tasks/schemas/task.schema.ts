import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, SchemaTypes, Types } from "mongoose";
import { Status } from "../enums/statusTask.enum";
import { Priority } from "../enums/priorityTask.enum";
import { User } from "../../users/schemas/user.schema";
import { Project } from "../../projects/schemas/project.schema";

@Schema({timestamps: true})
export class Task {

    @Prop({required: true, trim: true})
    title: string;

    @Prop({type: SchemaTypes.ObjectId, ref: Project.name, required: true, index: true})
    project: Types.ObjectId;

    @Prop({required: true, trim: true})
    description: string;

    @Prop({type: String, enum: Object.values(Status), default: Status.TO_DO})
    status: Status;

    @Prop({type: String, enum: Object.values(Priority), default: Priority.LOW})
    priority: Priority;

    @Prop({type: Number, min: 0, max: 100, default: 0})
    progress: number;

    @Prop({type: SchemaTypes.ObjectId, ref: User.name, required: true, index: true, immutable: true})
    creatorUser: Types.ObjectId;

    @Prop({type: [{type: SchemaTypes.ObjectId, ref: User.name}], default: [], index: true})
    members: Types.ObjectId[];

    @Prop({type: Date, required: true})
    startDate: Date;

    @Prop({type: Date, required: true})
    endDate: Date;

    @Prop({type: Date})
    completedAt?: Date;

}

export type TaskDocument = HydratedDocument<Task>;
export const TaskSchema = SchemaFactory.createForClass(Task);
