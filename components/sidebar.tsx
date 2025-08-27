"use client";

import React from "react";
import {Avatar, Button, ScrollShadow, Spacer, Tooltip} from "@heroui/react";
import {Icon} from "@iconify/react";
import {cn} from "@heroui/react";
import {motion} from "framer-motion";

import {DrRafaelSymbol} from "./dr-rafael-logo";
import {sectionItemsWithTeams} from "./sidebar-items";

export default function Component({ children }: { children?: React.ReactNode }) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  return (
    <div className="flex h-dvh w-full">
      <motion.div
        animate={{ width: isExpanded ? "18rem" : "4rem" }}
        className={cn(
          "border-r-small! border-divider transition-width relative flex h-full flex-col p-6",
          {
            "w-16 items-center px-2 py-6": !isExpanded,
            "w-72": isExpanded,
          },
        )}
        initial={false}
        transition={{ duration: 0.3 }}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
      >
        <div
          className={cn(
            "flex items-center gap-3 px-3",

            {
              "justify-center gap-0": !isExpanded,
            },
          )}
        >
          <div className="flex h-8 w-8 items-center justify-center">
            <DrRafaelSymbol size={32} />
          </div>
          <span
            className={cn("text-small font-bold uppercase opacity-100", {
              "w-0 opacity-0": !isExpanded,
            })}
          >
            Acme
          </span>
        </div>
        <Spacer y={8} />
        <div className="flex items-center gap-3 px-3">
          <Avatar
            className="flex-none"
            isBordered
            size="sm"
            src="https://i.pravatar.cc/150?u=a04258114e29026708c"
          />
          <div
            className={cn("flex max-w-full flex-col", { hidden: !isExpanded })}
          >
            <p className="text-small text-default-600 truncate font-medium">
              John Doe
            </p>
            <p className="text-tiny text-default-400 truncate">
              Product Designer
            </p>
          </div>
        </div>
        <ScrollShadow className="-mr-6 h-full max-h-full py-6 pr-6">
          <nav className="flex flex-col gap-1">
            {sectionItemsWithTeams.map((section) => (
              <div key={section.key} className="space-y-1">
                {section.title && !isExpanded && (
                  <div className="h-px bg-divider mx-2 my-2" />
                )}
                {section.title && isExpanded && (
                  <p className="text-tiny text-default-400 font-semibold uppercase px-2 mb-2">
                    {section.title}
                  </p>
                )}
                <div className="space-y-1">
                  {section.items?.map((item) => (
                    <div key={item.key}>
                      <Button
                        as="a"
                        className={cn(
                          "justify-start h-10 px-3 text-default-600 data-[hover=true]:text-foreground data-[hover=true]:bg-default-100",
                          {
                            "justify-center px-0 min-w-10": !isExpanded,
                          },
                        )}
                        endContent={isExpanded ? item.endContent : null}
                        fullWidth
                        href={item.href}
                        startContent={
                          item.icon ? (
                            <Icon
                              className="flex-shrink-0"
                              icon={item.icon}
                              width={20}
                            />
                          ) : (
                            item.startContent
                          )
                        }
                        variant="light"
                      >
                        {isExpanded && (
                          <span className="truncate text-small">
                            {item.title}
                          </span>
                        )}
                      </Button>
                      {item.items && isExpanded && (
                        <div className="ml-6 space-y-1 mt-1">
                          {item.items.map((subItem) => (
                            <Button
                              key={subItem.key}
                              as="a"
                              className="justify-start h-8 px-3 text-default-500 data-[hover=true]:text-foreground data-[hover=true]:bg-default-50"
                              fullWidth
                              href={subItem.href}
                              startContent={
                                subItem.icon && (
                                  <Icon
                                    className="flex-shrink-0"
                                    icon={subItem.icon}
                                    width={16}
                                  />
                                )
                              }
                              variant="light"
                            >
                              <span className="truncate text-small">
                                {subItem.title}
                              </span>
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </ScrollShadow>
        <Spacer y={2} />
        <div
          className={cn("mt-auto flex flex-col", {
            "items-center": !isExpanded,
          })}
        >
          <Tooltip content="Help & Feedback" placement="right">
            <Button
              className={cn(
                "text-default-500 data-[hover=true]:text-foreground justify-start truncate",
                {
                  "justify-center": !isExpanded,
                },
              )}
              fullWidth
              isIconOnly
              variant="light"
            >
              <Icon
                className="text-default-500"
                icon="lucide:help-circle"
                width={24}
              />
            </Button>
          </Tooltip>
          <Tooltip content="Log Out" placement="right">
            <Button
              className={cn(
                "text-default-500 data-[hover=true]:text-foreground justify-start",
                {
                  "justify-center": !isExpanded,
                },
              )}
              isIconOnly
              variant="light"
              onPress={() => {
                // Import and use useAuth hook
                if (typeof window !== 'undefined') {
                  localStorage.removeItem("authToken");
                  window.location.reload();
                }
              }}
            >
              <Icon
                className="text-default-500"
                icon="lucide:log-out"
                width={24}
              />
            </Button>
          </Tooltip>
        </div>
      </motion.div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex-shrink-0 rounded-medium border-small border-divider flex items-center gap-3 p-4 m-4 mb-0">
          <h2 className="text-medium text-default-700 font-medium">
            Dashboard
          </h2>
        </header>
        <main className="flex-1 p-4 overflow-auto">
          {children || (
            <div className="rounded-medium border-small border-divider flex h-full w-full flex-col gap-4 items-center justify-center">
              <p className="text-default-500">
                Selecione uma opção no menu lateral
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
