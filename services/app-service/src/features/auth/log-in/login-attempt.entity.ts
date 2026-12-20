import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('login_attempts')
@Index('login_attempts_username_ip_at_idx', ['username', 'ip', 'attemptedAt'])
export class LoginAttemptEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Not a foreign key: unknown usernames are counted too. */
  @Column({ type: 'varchar', length: 128 })
  username: string;

  @Column({ type: 'varchar', length: 45 })
  ip: string;

  @Column({ type: 'timestamptz', name: 'attempted_at' })
  attemptedAt: Date;
}
