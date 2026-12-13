import { beans, product, type Bean } from "./catalog";
export const unlocked = (id: Bean, served: number) =>
  served >= product(id).unlock;
export const nextUnlock = (served: number) =>
  beans.find((b) => served < b.unlock);
