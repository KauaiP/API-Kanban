import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateActionDto } from './dto/create-action.dto';
import { UpdateActionDto } from './dto/update-action.dto';
import { Action } from './schemas/action.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class ActionsService {

   constructor(@InjectModel(Action.name) private actionModel: Model<Action>) {}

  async create(dto: CreateActionDto) {
    return await this.actionModel.create(dto);
  }

  findAll() {
    return this.actionModel.find().exec();
  }

  async findOne(id: string) {
    const action = await this.actionModel.findById(id).exec();

    if(!action){
      throw new NotFoundException('ação não encontrada');
    }

    return action;
  }

  async update(id: string, dto: UpdateActionDto) {
    const action = await this.actionModel
    .findByIdAndUpdate(id, dto, {new: true, runValidators: true})
    .exec();

     if(!action){
      throw new NotFoundException('ação não encontrada');
    }

    return action;
  }

  async remove(id: string) {
    const action = await this.actionModel.findByIdAndDelete(id).exec();

    if(!action){
      throw new NotFoundException('ação não encontrada');
    }

  }
}
