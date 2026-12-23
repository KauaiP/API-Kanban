import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { randomBytes, scrypt as _scrypt } from 'node:crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

@Injectable()
export class UsersService {

  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(dto: CreateUserDto) {
    const password = await this.hashPassword(dto.password);
    return await this.userModel.create({...dto, password});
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
    if(dto.password){
      dto.password = await this.hashPassword(dto.password);
    }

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

  private async hashPassword(password: string){
    const salt = randomBytes(16).toString('hex');
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    return `${salt}.${hash.toString('hex')}`;
  }
}
