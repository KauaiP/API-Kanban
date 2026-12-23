import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Task } from './schemas/task.schema';
import { Model, UpdateQuery } from 'mongoose';
import { UsersService } from '../users/users.service';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { AddTaskMembersDto } from './dto/add-task-members.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<Task>,
    private userService: UsersService) {}

  async create(dto: CreateTaskDto) {
    await this.userService.findOne(dto.creatorUser);

    if(dto.members?.length){
      await this.userService.ensureAllExist(dto.members);
    }

    this.ensureValidDates(dto.startDate, dto.endDate);

    return this.taskModel.create(dto);
  }

  findAll() {
    return this.taskModel
    .find()
    .populate('creatorUser', 'firstName lastName photoUrl')
    .populate('members', 'firstName lastName photoUrl')
    .exec();
  }

  async findOne(id: string) {
    const task = await this.taskModel
    .findById(id)
    .populate('creatorUser', 'firstName lastName photoUrl')
    .populate('members', 'firstName lastName photoUrl')
    .exec();
    if(!task){
      throw new NotFoundException('tarefa não encontrada');
    }
    return task;
  }

  async update(id: string, dto: UpdateTaskDto) {
    if (dto.members?.length) {
      await this.userService.ensureAllExist(dto.members);
    }

    if (dto.startDate || dto.endDate) {
      let startDate: string | Date | undefined = dto.startDate;
      let endDate: string | Date | undefined = dto.endDate;

      if (!startDate || !endDate) {
        const current = await this.taskModel
          .findById(id)
          . select('startDate endDate')
          .exec();
        if (!current) {
          throw new NotFoundException('tarefa não encontrada');
        }
        startDate = startDate ?? current.startDate;
        endDate = endDate ?? current.endDate;
      }

      this.ensureValidDates(startDate, endDate);
    }

    const task = await this.taskModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();

    if (!task) {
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

  updateStatus(id: string, dto: UpdateTaskStatusDto){
    return this.updateAndReturn(id, {status: dto.status});
  }

  updateProgress(id: string, dto: UpdateTaskProgressDto){
    return this.updateAndReturn(id, {progress: dto.progress})
  }

  async addMembers(id: string, dto: AddTaskMembersDto) {
    await this.userService.ensureAllExist(dto.members);
    return this.updateAndReturn(id, {
    $addToSet: { members: { $each: dto.members } },
    });
  }

  removeMember(id: string, userId: string) {
    return this.updateAndReturn(id, { $pull: { members: userId } });
  }

  private async updateAndReturn(id: string, update: UpdateQuery<Task>) {
    const task = await this.taskModel
    .findByIdAndUpdate(id, update, { new: true, runValidators: true })
    .populate('creatorUser', 'firstName lastName photoUrl')
    .populate('members', 'firstName lastName photoUrl')
    .exec();

    if (!task) {
      throw new NotFoundException('tarefa não encontrada');
    }
    return task;
  }

  private ensureValidDates(startDate: string | Date, endDate: string | Date) {
    if (new Date(endDate) < new Date(startDate)) {
      throw new BadRequestException(
        'a data de término não pode ser anterior à data de início',
      );
    }
  }

  async ensureAllExist(ids: string[]) {
    const count = await this.taskModel.countDocuments({ _id: { $in: ids } });
    if (count !== ids.length) {
      throw new BadRequestException('uma ou mais tarefas não existem');
    }
  }

}
