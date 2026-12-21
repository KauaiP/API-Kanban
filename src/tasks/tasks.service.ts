import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Task } from './schemas/task.schema';
import { Model } from 'mongoose';

@Injectable()
export class TasksService {
  constructor(@InjectModel(Task.name) private taskModel: Model<Task>) {}

  async create(dto: CreateTaskDto) {
    return await this.taskModel.create(dto); 
  }

  findAll() {
    return this.taskModel.find().exec();
  }

  async findOne(id: string) {
    const task = await this.taskModel.findById(id).exec();
    if(!task){
      throw new NotFoundException('tarefa não encontrada');
    }
    return task;
  }

  async update(id: string, dto: UpdateTaskDto) {
    const task = await this.taskModel
    .findByIdAndUpdate(id, dto, {new: true, runValidators: true})
    .exec();

    if(!task){
      throw new NotFoundException('tarefa não encontrada');
    }

    return task;
  }

  async remove(id: string) {
    const task = await this.taskModel.findByIdAndDelete(id).exec();

     if(!task){
     throw new NotFoundException('tarefa não encontrada'); 
    }
  }

}
