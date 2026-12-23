import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Action } from './schemas/action.schema';
import { ActionType } from './enums/action-type.enum';

export interface RecordActionInput {
  type: ActionType;
  description: string;
  affectedUsers?: (Types.ObjectId | string)[];
  task?: Types.ObjectId | string;
  project?: Types.ObjectId | string;
}

@Injectable()
export class ActionsService {
  constructor(@InjectModel(Action.name) private actionModel: Model<Action>) {}

  record(input: RecordActionInput) {
    return this.actionModel.create(input);
  }

  findAll() {
    return this.actionModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string) {
    const action = await this.actionModel.findById(id).exec();

    if (!action) {
      throw new NotFoundException('ação não encontrada');
    }

    return action;
  }
}