<?php
declare(strict_types=1);

namespace ExpertsAcademy\Studio\Repo;

use ExpertsAcademy\Studio\Auth\Roles;
use ExpertsAcademy\Studio\Db;
use ExpertsAcademy\Studio\Problem;

/** CMS user role assignment, enforced by Auth::requirePermission on the backend. */
final class RoleRepository
{
    /** @return list<array<string,mixed>> */
    public function users(): array
    {
        $rows = Db::all(
            "SELECT u.tbl_user_id AS id, u.tbl_user_username AS username, u.tbl_user_status AS status,
                    r.role, r.updated_at
             FROM tbl_user u
             LEFT JOIN tbl_studio_user_roles r ON r.user_id = u.tbl_user_id
             ORDER BY u.tbl_user_username"
        );
        foreach ($rows as &$row) {
            $hasExplicitRole = is_string($row['role']) && $row['role'] !== '';
            $legacy = match ((int) $row['status']) {
                0 => Roles::ADMINISTRATOR,
                1 => Roles::EDITOR,
                default => Roles::REVIEWER,
            };
            $row['id'] = (string) $row['id'];
            $row['username'] = (string) $row['username'];
            $row['role_source'] = $hasExplicitRole ? 'assigned' : 'legacy';
            $row['role'] = $hasExplicitRole ? (string) $row['role'] : $legacy;
            $row['permissions'] = Roles::permissions((string) $row['role']);
            unset($row['status']);
        }
        return $rows;
    }

    public function assign(string $userId, string $role, string $actorId): void
    {
        if (!Roles::isValid($role)) {
            throw Problem::invalid(['role' => 'Unknown role.']);
        }

        $lockName = 'ea_studio_role_assign';
        $lock = Db::one('SELECT GET_LOCK(?, 10) AS acquired', [$lockName]);
        if ((int) ($lock['acquired'] ?? 0) !== 1) {
            throw new Problem(409, 'Another role update is in progress. Try again.');
        }

        try {
            Db::transaction(function () use ($userId, $role, $actorId): void {
                $user = Db::one(
                    'SELECT tbl_user_id, tbl_user_status FROM tbl_user WHERE tbl_user_id = ? FOR UPDATE',
                    [$userId]
                );
                if ($user === null) {
                    throw new Problem(404, 'CMS user not found.');
                }

                $assigned = Db::one('SELECT role FROM tbl_studio_user_roles WHERE user_id = ? FOR UPDATE', [$userId]);
                $currentRole = is_array($assigned) && is_string($assigned['role'] ?? null)
                    ? (string) $assigned['role']
                    : match ((int) $user['tbl_user_status']) {
                        0 => Roles::ADMINISTRATOR,
                        1 => Roles::EDITOR,
                        default => Roles::REVIEWER,
                    };

                // Never allow an assignment to remove the final effective administrator.
                // Legacy status-0 owners count unless they already have an explicit role.
                if ($currentRole === Roles::ADMINISTRATOR && $role !== Roles::ADMINISTRATOR) {
                    $admins = Db::one(
                        "SELECT COUNT(*) AS n
                         FROM tbl_user u
                         LEFT JOIN tbl_studio_user_roles r ON r.user_id = u.tbl_user_id
                         WHERE u.tbl_user_id <> ?
                           AND (r.role = 'administrator' OR (r.user_id IS NULL AND u.tbl_user_status = 0))",
                        [$userId]
                    );
                    if ((int) ($admins['n'] ?? 0) === 0) {
                        throw new Problem(422, 'Keep at least one administrator account.');
                    }
                }

                Db::run(
                    'INSERT INTO tbl_studio_user_roles (user_id, role, updated_by) VALUES (?, ?, ?)
                     ON DUPLICATE KEY UPDATE role = VALUES(role), updated_by = VALUES(updated_by)',
                    [$userId, $role, $actorId]
                );
                (new AuditRepository())->record($actorId, 'role.assigned', 'user', $userId, null, [
                    'role' => $role,
                    'previous_role' => $currentRole,
                ]);
            });
        } finally {
            Db::one('SELECT RELEASE_LOCK(?) AS released', [$lockName]);
        }
    }
}
