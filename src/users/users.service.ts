import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class UsersService {

  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(dto: CreateUserDto) {
    try{
      return await this.userModel.create(dto);
    } catch (error){
      if(typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new ConflictException('email já cadastrado');
      }
      throw error;
    }
  }

  findAll() {
    return this.userModel.find().exec();
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).exec();
    if(!user){
      throw new NotFoundException('usuário não encontrado');
    }
    return user;
   
  }

  async update(id: string, dto: UpdateUserDto) {
    try{
      const user = await this.userModel
      .findByIdAndUpdate(id, dto, {new: true, runValidators: true})
      .exec();

      if(!user){
        throw new NotFoundException('usuário não encontrado');
      }

      return user;

    } catch (error){
       if(typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new ConflictException('email já cadastrado');
      }
      throw error;
    }
  }

  async remove(id: string) {
    const user = await this.userModel.findByIdAndDelete(id).exec();

    if(!user){
     throw new NotFoundException('usuário não encontrado'); 
    }
  }
  
}
