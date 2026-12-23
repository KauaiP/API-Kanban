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
import { ActionType } from '../actions/enums/action-type.enum';
import { Status } from './enums/statusTask.enum';
import { ActionsService } from '../actions/actions.service';
import { ProjectsService } from '../projects/projects.service';

const STATUS_ACTION: Record<Status, ActionType> = {
  [Status.TO_DO]: ActionType.MARKED_TASK_TO_DO,
  [Status.IN_PROGRESS]: ActionType.MARKED_TASK_IN_PROGRESS,
  [Status.DONE]: ActionType.MARKED_TASK_DONE,
};

@Injectable()
export class TasksService {

  constructor(
    @InjectModel(Task.name) private taskModel: Model<Task>,
    private userService: UsersService,
    private actionsService: ActionsService,
    private projectsService: ProjectsService) {}

  async create(dto: CreateTaskDto) {
    await this.userService.findOne(dto.creatorUser);

    if(dto.members?.length){
      await this.userService.ensureAllExist(dto.members);
    }

    if (dto.project) {
      await this.projectsService.findOne(dto.project);
    }

    this.ensureValidDates(dto.startDate, dto.endDate);

    const task = await this.taskModel.create({
      ...dto,
      completedAt: dto.status === Status.DONE ? new Date() : undefined,
    });

     await this.actionsService.record({
      type: ActionType.TASK_CREATED,
      description: `A tarefa "${task.title}" foi criada`,
      affectedUsers: [task.creatorUser, ...task.members],
      task: task._id,
    });

    return task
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

    if (dto.project) {
      await this.projectsService.findOne(dto.project);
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

    const task = await this.updateAndReturn(id, dto);

    await this.actionsService.record({
      type: ActionType.TASK_UPDATED,
      description: `A tarefa "${task.title}" foi atualizada`,
      affectedUsers: task.members,
      task: task._id,
    });

    return task;
  }

  async remove(id: string) {
    const task = await this.taskModel.findByIdAndDelete(id).exec();

     if(!task){
     throw new NotFoundException('tarefa não encontrada'); 
    }

    await this.actionsService.record({
      type: ActionType.TASK_DELETED,
      description: `A tarefa "${task.title}" foi removida`,
      affectedUsers: task.members,
      task: task._id,
    });
  }

  async updateStatus(id: string, dto: UpdateTaskStatusDto){
    const update: UpdateQuery<Task> =
      dto.status === Status.DONE
        ? { status: dto.status, completedAt: new Date() }
        : { status: dto.status, $unset: { completedAt: 1 } };

    const task = await this.updateAndReturn(id, update);

    await this.actionsService.record({
      type: STATUS_ACTION[dto.status],
      description: `A tarefa "${task.title}" foi movida para ${dto.status}`,
      affectedUsers: task.members,
      task: task._id,
    });

    return task;
  }

  async updateProgress(id: string, dto: UpdateTaskProgressDto){
    const task = await this.updateAndReturn(id, {progress: dto.progress});

    await this.actionsService.record({
      type: ActionType.TASK_PROGRESS_UPDATED,
      description: `O progresso da tarefa "${task.title}" foi para ${dto.progress}%`,
      affectedUsers: task.members,
      task: task._id,
    });

    return task;
  }

  async addMembers(id: string, dto: AddTaskMembersDto) {
    await this.userService.ensureAllExist(dto.members);

    const task = await this.updateAndReturn(id, { $addToSet: { members: { $each: dto.members } },});

    await this.actionsService.record({
      type: ActionType.MEMBER_ADDED,
      description: `Participantes adicionados à tarefa "${task.title}"`,
      affectedUsers: dto.members,
      task: task._id,
    });

    return task;
  }

  async removeMember(id: string, userId: string) {
    const task = await this.updateAndReturn(id, { $pull: { members: userId } });

    await this.actionsService.record({
      type: ActionType.MEMBER_REMOVED,
      description: `Um participante foi removido da tarefa "${task.title}"`,
      affectedUsers: [userId],
      task: task._id,
    });

    return task;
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

}
