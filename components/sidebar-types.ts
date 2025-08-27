import { ReactNode } from "react";

export enum SidebarItemType {
  Nest = "nest",
}

export type SidebarItem = {
  key: string;
  title: string;
  href?: string;
  icon?: string;
  startContent?: ReactNode;
  endContent?: ReactNode;
  type?: SidebarItemType;
  items?: SidebarItem[];
};
