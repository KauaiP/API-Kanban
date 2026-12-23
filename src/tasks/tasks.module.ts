import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Task, TaskSchema } from './schemas/task.schema';
import { UsersModule } from '../users/users.module';
import { ActionsModule } from '../actions/actions.module';

@Module({
  imports: [
    MongooseModule.forFeature([{name: Task.name, schema: TaskSchema}]),
    UsersModule,
    ActionsModule
  ],
  exports: [
    TasksService
  ],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
