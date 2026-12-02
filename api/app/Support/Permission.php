<?php

namespace App\Support;

/**
 * The complete set of permissions the API knows.
 *
 * This is code, not data. A permission is real only if some middleware checks
 * it, so the set cannot be invented in an admin UI; roles (which are data)
 * group these.
 *
 * Answering an event is a permission (`attendance.respond`), held through the
 * `musician` role rather than derived from a register. A register only groups
 * and displays; it never grants anything (ADR 0014). An organiser who does not
 * play does not hold `musician`, and one who does (`demo.both`) holds both
 * roles, the case an either/or role model breaks.
 */
enum Permission: string
{
    case EventsManage = 'events.manage';
    case AttendanceViewAll = 'attendance.view_all';
    case AttendanceRecordForOthers = 'attendance.record_for_others';
    case MembersManage = 'members.manage';
    case RegistrationsView = 'registrations.view';

    /**
     * Editing or cancelling somebody's booking, as opposed to reading the
     * guest list.
     *
     * Separate from RegistrationsView: guests get no self-service (ADR 0020),
     * so the committee corrects mistakes, but `committee` holds
     * RegistrationsView, and widening that token would give the role that only
     * reads the list the power to delete from it.
     */
    case RegistrationsManage = 'registrations.manage';

    /**
     * Reading the committee inbox, and the messages the public has sent.
     *
     * `committee` holds this as its second permission: a prestation enquiry is
     * committee business, and somebody has to be able to read one.
     */
    case MessagesView = 'messages.view';

    /**
     * Marking a message handled, reopening it, and deleting it.
     *
     * Separate from MessagesView for the same reason RegistrationsManage is
     * separate from RegistrationsView: the token that only reads must not carry
     * the power to destroy. Binning a stranger's message is direction's call,
     * and `committee` does not hold this.
     */
    case MessagesManage = 'messages.manage';

    /**
     * Adding, correcting and deleting the entries of the band's history.
     *
     * Granted to `direction` by migration. Not to `committee`, whose role is
     * reading what the public sends, not publishing on the band's behalf.
     */
    case HistoryManage = 'history.manage';

    /**
     * Uploading pictures to the shared library, deleting them, and placing them
     * in any photo slot of the site.
     *
     * Granted to `direction` by migration. Not to `committee`, whose role is
     * reading what the public sends, not choosing what the public site shows.
     */
    case ImagesManage = 'images.manage';

    /**
     * Changing the content blocks of the public pages where they are shown:
     * wording, contacts, the booking number, the band's links (#106).
     *
     * Granted by migration to every role that held images.manage, since
     * choosing what the public site says and choosing what it shows have been
     * the same people. Not to `committee`, for the reason given there.
     */
    case ContentManage = 'content.manage';

    /**
     * Creating roles, naming them, changing what they grant and deleting
     * them: the role editor (#194).
     *
     * Not members.manage, which gives or takes roles for a person. Deciding
     * what a role means and deciding who holds it are different jobs, and a
     * holder of only this one cannot hand themselves a role. Granted to
     * `direction` by migration, and AccessIntegrity keeps one holder of it
     * alive through every write, as it does for members.manage.
     */
    case RolesManage = 'roles.manage';

    /**
     * Reading the planning: the event list, a single event, and the event
     * tags that label them.
     *
     * Held by the baseline `member` role, so every account has it.
     */
    case EventsView = 'events.view';

    /**
     * Answering for oneself: PUT and DELETE /events/{event}/attendance.
     *
     * Held by the baseline `member` role, so every account may answer (ADR
     * 0051). Who is expected to, and so who the chase list and the
     * planning's counts include, is `members.takes_part`, not this. Recording
     * an answer for somebody else is AttendanceRecordForOthers and is
     * unrelated.
     */
    case AttendanceRespond = 'attendance.respond';

    /**
     * Managing one's own account: POST /me/password.
     *
     * Held by the baseline `member` role.
     */
    case AccountManage = 'account.manage';
}
