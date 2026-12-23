import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, SchemaTypes, Types } from "mongoose";
import { User } from "../../users/schemas/user.schema";
import type { Task } from "../../tasks/schemas/task.schema";

@Schema({timestamps: true, toJSON: {virtuals: true}})
export class Project {

    @Prop({required: true, trim: true})
    title: string;

    @Prop({required: true, trim: true})
    description: string;

    @Prop({type: [{type: SchemaTypes.ObjectId, ref: User.name}], default: [], index: true})
    members: Types.ObjectId[];

    @Prop({type: Number, default: 0})
    estimatedTime: number;

    tasks?: Task[];

}

export type ProjectDocument = HydratedDocument<Project>;
export const ProjectSchema = SchemaFactory.createForClass(Project);

ProjectSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'project',
});