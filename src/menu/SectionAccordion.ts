import Clutter from "gi://Clutter";
import St from "gi://St";

import { ensureActorVisibleInScrollView } from "resource:///org/gnome/shell/misc/animationUtils.js";
import * as PopupMenu from "resource:///org/gnome/shell/ui/popupMenu.js";

import type { Section } from "../shortcuts/types.js";
import type { Tooltip } from "../ui/Tooltip.js";
import { buildRow } from "./row.js";
import { NO_ANIMATION } from "./noAnimation.js";

export class SectionAccordion {
  readonly items: PopupMenu.PopupSubMenuMenuItem[];
  private open: PopupMenu.PopupSubMenuMenuItem | null = null;

  constructor(sections: Section[], tooltip: Tooltip) {
    this.items = sections.map((section) => this.buildSection(section, tooltip));
  }

  restore(): void {
    if (this.open) this.show(this.open);
  }

  private buildSection(
    section: Section,
    tooltip: Tooltip,
  ): PopupMenu.PopupSubMenuMenuItem {
    const submenu = new PopupMenu.PopupSubMenuMenuItem(section.title, true);

    if (submenu.icon) submenu.icon.icon_name = section.icon;
    submenu.menu.actor.add_style_class_name("dory-section");

    submenu._setOpenState = (open) => {
      if (open) this.show(submenu);
      else this.hide(submenu);
    };

    submenu.menu.connect("open-state-changed", (_menu, isOpen: boolean) => {
      if (isOpen) this.open = submenu;
      else if (this.open === submenu) this.open = null;
    });

    submenu.connect("key-press-event", (_actor, event: Clutter.Event) => {
      if (event.get_key_symbol() === Clutter.KEY_Left && submenu.menu.isOpen) {
        this.hide(submenu);
        return Clutter.EVENT_STOP;
      }
      return Clutter.EVENT_PROPAGATE;
    });

    // Scroll outer menu into view when arrow-key focus lands on the section header.
    submenu.connect("key-focus-in", () => {
      const event = Clutter.get_current_event() as Clutter.Event | null;
      if (event?.type() === Clutter.EventType.KEY_PRESS) {
        let parent: Clutter.Actor | null = submenu.get_parent();
        while (parent && !(parent instanceof St.ScrollView)) {
          parent = parent.get_parent();
        }
        if (parent) {
          ensureActorVisibleInScrollView(
            parent as St.ScrollView<Clutter.Actor>,
            submenu,
          );
        }
      }
    });

    for (const shortcut of section.items) {
      const row = buildRow(shortcut, tooltip);
      // Scroll arrow-key focus into view; hovering also focuses rows, but must not scroll.
      row.connect("key-focus-in", () => {
        // Null when focus moves without an event; the typings miss that.
        const event = Clutter.get_current_event() as Clutter.Event | null;
        if (event?.type() === Clutter.EventType.KEY_PRESS)
          ensureActorVisibleInScrollView(submenu.menu.actor, row);
      });
      submenu.menu.addMenuItem(row);
    }
    return submenu;
  }

  private show(submenu: PopupMenu.PopupSubMenuMenuItem): void {
    if (submenu.menu.isOpen) return;

    for (const other of this.items) {
      if (other !== submenu) other.menu.close(NO_ANIMATION);
    }
    submenu.menu.open(NO_ANIMATION);
    // open() disables scrolling when the whole menu fits, which would clip at max-height.
    submenu.menu.actor.vscrollbar_policy = St.PolicyType.AUTOMATIC;
    this.open = submenu;
  }

  private hide(submenu: PopupMenu.PopupSubMenuMenuItem): void {
    submenu.menu.close(NO_ANIMATION);
    if (this.open === submenu) this.open = null;
  }
}
