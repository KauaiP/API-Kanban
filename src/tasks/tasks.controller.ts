import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { AddTaskMembersDto } from './dto/add-task-members.dto';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  findAll() {
    return this.tasksService.findAll();
  }

  @Get(':id')
   findOne(@Param('id') id: string) {
     return this.tasksService.findOne(id);
   }
 
   @Patch(':id')
   update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
     return this.tasksService.update(id, updateTaskDto);
   }
 
   @Delete(':id')
   remove(@Param('id') id: string) {
     return this.tasksService.remove(id);
   }

   @Patch(':id/status')
   updateStatus(@Param('id') id: string, @Body() updateStatusDto: UpdateTaskStatusDto){
      return this.tasksService.updateStatus(id, updateStatusDto);
   }

   @Patch(':id/progress')
   updateProgress(@Param('id') id: string, @Body() updateProgressDto: UpdateTaskProgressDto){
    return this.tasksService.updateProgress(id, updateProgressDto);
   }

   @Post(':id/members')
    addMembers(@Param('id') id: string, @Body() dto: AddTaskMembersDto) {
      return this.tasksService.addMembers(id, dto);
  }

  @Delete(':id/members/:userId')
  removeMember(@Param('id') id: string, @Param('userId') userId: string,) {
      return this.tasksService.removeMember(id, userId);
  }

}
