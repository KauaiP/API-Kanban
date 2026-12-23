import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project } from './schemas/project.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UsersService } from '../users/users.service';
import { TasksService } from '../tasks/tasks.service';

@Injectable()
export class ProjectsService {

  constructor(
    @InjectModel(Project.name) private projectModel: Model<Project>,
    private userService: UsersService,) {}

  async create(dto: CreateProjectDto) {

    if(dto.members?.length){
      await this.userService.ensureAllExist(dto.members);
    }

    return await this.projectModel.create(dto);
  }

  findAll() {
    return this.projectModel.find().exec();
  }

  async findOne(id: string) {
    const project = await this.projectModel
    .findById(id)
    .populate('tasks', 'title status priority progress')
    .exec();

    if(!project){
      throw new NotFoundException('projeto não encontrado');
    }

    return project;
  }

  async update(id: string, dto: UpdateProjectDto) {

    if(dto.members?.length){
      await this.userService.ensureAllExist(dto.members);
    }

     const project = await this.projectModel
    .findByIdAndUpdate(id, dto, {new: true, runValidators: true})
    .exec();

    if(!project){
      throw new NotFoundException('projeto não encontrado');
    }

    return project;
  }

  async remove(id: string) {
    const project = await this.findOne(id);

    if (project.tasks?.length) {
      throw new ConflictException(
        'o projeto possui tarefas; remova ou mova as tarefas antes de apagá-lo',
      );
    }

    await this.projectModel.findByIdAndDelete(id).exec();
  }

}
