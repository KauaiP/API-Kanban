import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Task, TaskSchema } from './schemas/task.schema';
import { UsersService } from '../users/users.service';

@Module({
  imports: [
    MongooseModule.forFeature([{name: Task.name, schema: TaskSchema}]),
    UsersService
  ],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
