import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class UsersService {

  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(dto: CreateUserDto) {
    return await this.userModel.create(dto);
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
    const user = await this.userModel
    .findByIdAndUpdate(id, dto, {new: true, runValidators: true})
    .exec();

    if(!user){
      throw new NotFoundException('usuário não encontrado');
    }

    return user;
  }

  async remove(id: string) {
    const user = await this.userModel.findByIdAndDelete(id).exec();

    if(!user){
     throw new NotFoundException('usuário não encontrado'); 
    }
  }
  

  async ensureAllExist(ids: string[]) {
  const count = await this.userModel.countDocuments({ _id: { $in: ids } });
  if (count !== ids.length) {
    throw new BadRequestException('um ou mais usuários não existem');
  }
}
}
