
export const getEligibleSchemes = (user, schemes) => {
    return schemes.filter(Scheme => {

        if (!Scheme.criteria) return false

        if (Scheme.state !== 'ALL' && Scheme.state !== user.state) return false

        if (Scheme.criteria.min_age !== undefined && user.age < Scheme.criteria.min_age) return false

        if (Scheme.criteria.max_age !== undefined && user.age > Scheme.criteria.max_age) return false

        if (Scheme.criteria.category && !Scheme.criteria.category.includes(user.category)) return false

        if (Scheme.criteria.education_level && !Scheme.criteria.education_level.includes(user.education_level)) return false

        return true
    })
}