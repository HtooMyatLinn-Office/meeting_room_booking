import { Schema, model, type HydratedDocument, type Model } from 'mongoose';
import { USER_ROLES, UserRole } from '../../shared/types/roles';
import type { UserDocument } from './users.types';

/**
 * User collection — identity + RBAC role for the single meeting room system.
 *
 * Spec fields: id (_id), name, role
 */
const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      minlength: [1, 'User name must be at least 1 character'],
      maxlength: [100, 'User name must be at most 100 characters'],
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLES,
        message: `Role must be one of: ${USER_ROLES.join(', ')}`,
      },
      required: [true, 'User role is required'],
      default: UserRole.User,
    },
  },
  {
    collection: 'users',
    // Spec only requires id, name, role — no createdAt/updatedAt on User.
    timestamps: false,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  },
);

/**
 * Index: role
 * Why: Admin user listing and future filters by role ("all owners", seed checks).
 * Role cardinality is tiny, but the index keeps role-scoped queries index-only
 * and supports efficient $match in aggregations that group activity by role later.
 */
userSchema.index({ role: 1 });

/**
 * Index: name
 * Why: Auth "select user" / admin search by name without a collection scan.
 * Not unique — the brief does not require unique display names.
 */
userSchema.index({ name: 1 });

export type UserModelDocument = HydratedDocument<UserDocument>;
export type UserModel = Model<UserDocument>;

export const UserModel = model<UserDocument>('User', userSchema);
