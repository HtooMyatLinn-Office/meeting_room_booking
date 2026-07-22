import { Types } from 'mongoose';
import { UserRole } from '../../shared/types/roles';
import type { CreateUserInput, User } from './users.types';
import { UserModel } from './users.model';

type LeanUser = {
  _id: Types.ObjectId;
  name: string;
  role: UserRole;
};

function toUser(doc: LeanUser): User {
  return {
    id: String(doc._id),
    name: doc.name,
    role: doc.role,
  };
}

export const usersRepository = {
  async findAll(): Promise<User[]> {
    const docs = await UserModel.find().sort({ name: 1 }).lean<LeanUser[]>().exec();
    return docs.map(toUser);
  },

  async findById(id: string): Promise<User | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await UserModel.findById(id).lean<LeanUser | null>().exec();
    return doc ? toUser(doc) : null;
  },

  async count(): Promise<number> {
    return UserModel.countDocuments().exec();
  },

  async countByRole(role: UserRole): Promise<number> {
    return UserModel.countDocuments({ role }).exec();
  },

  async create(input: CreateUserInput): Promise<User> {
    const doc = await UserModel.create({
      name: input.name,
      role: input.role,
    });
    return toUser({
      _id: doc._id as Types.ObjectId,
      name: doc.name,
      role: doc.role,
    });
  },

  async createMany(
    users: ReadonlyArray<{ name: string; role: UserRole }>,
  ): Promise<User[]> {
    const docs = await UserModel.insertMany([...users]);
    return docs.map((doc) =>
      toUser({
        _id: doc._id as Types.ObjectId,
        name: doc.name,
        role: doc.role,
      }),
    );
  },

  async updateRole(id: string, role: UserRole): Promise<User | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await UserModel.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true },
    )
      .lean<LeanUser | null>()
      .exec();
    return doc ? toUser(doc) : null;
  },

  async deleteById(id: string): Promise<User | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await UserModel.findByIdAndDelete(id).lean<LeanUser | null>().exec();
    return doc ? toUser(doc) : null;
  },
};
