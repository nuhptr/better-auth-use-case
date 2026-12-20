import { describe, expect, it } from "bun:test"
import {
   DEFAULT_AUTHENTICATED_PERMISSIONS,
   hasAllPermissions,
   hasAnyPermission,
   hasPermission,
   isPermissionCode,
   PERMISSION_CATALOG,
   PERMISSION_CODES,
   type PermissionCode,
   type PermissionSet,
} from "@models/permission.model"

/**
 * Creates an immutable permission set fixture from an array of permission codes
 * for deterministic PBAC helper evaluation tests.
 */
function buildPermissionSetFixture(permissionCodes: readonly PermissionCode[]): PermissionSet {
   return new Set<PermissionCode>(permissionCodes)
}

describe("isPermissionCode", () => {
   it("returns true for every defined granular permission code", () => {
      for (const permissionCode of Object.values(PERMISSION_CODES)) {
         expect(isPermissionCode(permissionCode)).toBe(true)
      }
   })

   it("returns false for arbitrary role names or unknown permission strings", () => {
      expect(isPermissionCode("ADMIN")).toBe(false)
      expect(isPermissionCode("USER")).toBe(false)
      expect(isPermissionCode("profile:delete")).toBe(false)
      expect(isPermissionCode("")).toBe(false)
   })
})

describe("hasPermission, hasAllPermissions, and hasAnyPermission", () => {
   it("evaluates single permission membership accurately", () => {
      const grantedPermissions = buildPermissionSetFixture([
         PERMISSION_CODES.PROFILE_READ,
         PERMISSION_CODES.SESSIONS_MANAGE,
      ])

      expect(hasPermission(grantedPermissions, PERMISSION_CODES.PROFILE_READ)).toBe(true)
      expect(hasPermission(grantedPermissions, PERMISSION_CODES.SESSIONS_MANAGE)).toBe(true)
      expect(hasPermission(grantedPermissions, PERMISSION_CODES.ACCESS_CONTROL_MANAGE)).toBe(false)
   })

   it("evaluates conjunction requirements with hasAllPermissions", () => {
      const grantedPermissions = buildPermissionSetFixture([
         PERMISSION_CODES.PROFILE_READ,
         PERMISSION_CODES.PROFILE_UPDATE,
      ])

      expect(
         hasAllPermissions(grantedPermissions, [
            PERMISSION_CODES.PROFILE_READ,
            PERMISSION_CODES.PROFILE_UPDATE,
         ])
      ).toBe(true)
      expect(
         hasAllPermissions(grantedPermissions, [
            PERMISSION_CODES.PROFILE_READ,
            PERMISSION_CODES.SECURITY_MANAGE,
         ])
      ).toBe(false)
      expect(hasAllPermissions(grantedPermissions, [])).toBe(true)
   })

   it("evaluates disjunction requirements with hasAnyPermission", () => {
      const grantedPermissions = buildPermissionSetFixture([PERMISSION_CODES.ORGANIZATION_READ])

      expect(
         hasAnyPermission(grantedPermissions, [
            PERMISSION_CODES.ORGANIZATION_CREATE,
            PERMISSION_CODES.ORGANIZATION_READ,
         ])
      ).toBe(true)
      expect(
         hasAnyPermission(grantedPermissions, [
            PERMISSION_CODES.ACCESS_CONTROL_READ,
            PERMISSION_CODES.ACCESS_CONTROL_MANAGE,
         ])
      ).toBe(false)
      expect(hasAnyPermission(grantedPermissions, [])).toBe(false)
   })
})

describe("PERMISSION_CATALOG and DEFAULT_AUTHENTICATED_PERMISSIONS", () => {
   it("ensures PERMISSION_CATALOG covers every permission code in PERMISSION_CODES without duplicates", () => {
      const definedCodes = Object.values(PERMISSION_CODES)
      const catalogCodes = PERMISSION_CATALOG.map(
         (permissionDefinition) => permissionDefinition.code
      )
      const uniqueCatalogCodes = new Set(catalogCodes)

      expect(uniqueCatalogCodes.size).toBe(definedCodes.length)
      expect(PERMISSION_CATALOG.length).toBe(definedCodes.length)

      for (const permissionCode of definedCodes) {
         expect(uniqueCatalogCodes.has(permissionCode)).toBe(true)
      }
   })

   it("grants baseline self-service permissions without administrative access-control mutation rights", () => {
      const defaultPermissionSet = buildPermissionSetFixture(DEFAULT_AUTHENTICATED_PERMISSIONS)

      expect(
         hasAllPermissions(defaultPermissionSet, [
            PERMISSION_CODES.PROFILE_READ,
            PERMISSION_CODES.PROFILE_UPDATE,
            PERMISSION_CODES.SECURITY_MANAGE,
            PERMISSION_CODES.SESSIONS_MANAGE,
            PERMISSION_CODES.ORGANIZATION_CREATE,
            PERMISSION_CODES.ORGANIZATION_READ,
         ])
      ).toBe(true)

      expect(hasPermission(defaultPermissionSet, PERMISSION_CODES.ACCESS_CONTROL_READ)).toBe(false)
      expect(hasPermission(defaultPermissionSet, PERMISSION_CODES.ACCESS_CONTROL_MANAGE)).toBe(
         false
      )
      expect(
         hasPermission(defaultPermissionSet, PERMISSION_CODES.ORGANIZATION_MEMBERS_MANAGE)
      ).toBe(false)
   })
})
