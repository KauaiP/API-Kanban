import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ActionType } from "../enums/action-type.enum";
import { HydratedDocument, Types } from "mongoose";
import { User } from "../../users/schemas/user.schema";
import { Project } from "../../projects/schemas/project.schema";
import { Task } from "../../tasks/schemas/task.schema";

@Schema({timestamps: {createdAt: true, updatedAt: false}})
export class Action {

    @Prop({type: String, enum: ActionType, required: true})
    type: ActionType;

    @Prop({required: true, trim: true})
    description: string;

    @Prop({type: Types.ObjectId, ref: User.name, required: true, index: true})
    performedBy: Types.ObjectId;

    @Prop({type: [{type: Types.ObjectId, ref: User.name}], default: []})
    affectedUsers: Types.ObjectId[];

    @Prop({type: Types.ObjectId, ref: Project.name})
    project?: Types.ObjectId;

    @Prop({type: Types.ObjectId, ref: Task.name})
    task?: Types.ObjectId;
}

export type ActionDocument = HydratedDocument<Action>;
export const ActionSchema = SchemaFactory.createForClass(Action);

ActionSchema.index({ affectedUsers: 1, createdAt: -1 });
ActionSchema.index({ project: 1, createdAt: -1 });
ActionSchema.index({ task: 1, createdAt: -1 });