type UserData = {
  id: string;
  userName: string;
  roomName: string;
};

export default class UserService {
  private userMap: Map<string, UserData>;

  constructor() {
    this.userMap = new Map();
  }

  addUser(data: UserData) {
    this.userMap.set(data.id, data);
  }

  removeUser(id: string) {
    if (!this.userMap.has(id)) {
      return;
    }
    this.userMap.delete(id);
  }

  getUser(id: string): UserData | null {
    return this.userMap.get(id) || null;
  }

  userDataHandler(id: string, userName: string, roomName: string): UserData {
    const user = { id, userName, roomName };
    this.addUser(user);
    return user;
  }
}
